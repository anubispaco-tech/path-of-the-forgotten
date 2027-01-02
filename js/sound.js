/* 被遺忘者之路 · 戰鬥音效（v1.49.0）：厚重寫實
 * 素材 assets/audio/sfx1.mp3（tools/build_sfx.py 合成），切點在 data/sfx_meta.js。還沒下載完之前，沿用 juice.js 的即時合成音
 * 打擊＝武器層＋材質層（打骷髏碎骨、打魔像石頭…）；法術聲跟著畫面上的特效走（burst／ptFx／enFx…），畫面是什麼元素就出什麼聲音 */
'use strict';
const SND={buf:null,t0:0,ld:0,V:[],last:{},n:{},h:{},rec:[],e:null,src:'',bm:null,log:null};
const sndMax=()=>/iPhone|Android/.test(navigator.userAgent)?20:28;
function sndLoad(){const c=SFX.ctx;if(!c||!(sfxOn()||bgmOn()))return;if(!SND.ubuf&&!SND.ul){SND.ul=1;sndGet('ui1','ubuf','ut0','ul')}if(!SND.buf&&!SND.ld&&sfxOn()){SND.ld=1;sndGet('sfx1','buf','t0','ld')}}
function sndGet(u,kb,kt,kl){const c=SFX.ctx;
  fetch('assets/audio/'+u+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>c.decodeAudioData(b,y,n))).then(b=>{
    // 各家瀏覽器解 mp3 的開頭留白長度不同：找開頭那個尖點當作零點
    const d=b.getChannelData(0),n=Math.min(d.length,Math.floor(b.sampleRate*.24));let m=0,k=0;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;k=i}}SND[kt]=k/b.sampleRate-.00045;SND[kb]=b}).catch(()=>setTimeout(()=>{SND[kl]=0},20000))}
addEventListener('pointerdown',()=>setTimeout(sndLoad,1200),{passive:true});addEventListener('keydown',()=>setTimeout(sndLoad,1200));
/* 播一個聲音。o：v 音量、x 世界座標（左右聲道）、p 優先（0 打擊 1 法術 2 首領）、gap 同名最短間隔、r 播放速度、at 延後秒數 */
function snd(n,o){const c=SFX.ctx,U=!SND_M[n],L=SND_M[n]||SND_U[n],B=U?SND.ubuf:SND.buf;if(!L||!B||!sfxOn()||!c||c.state!=='running')return false;o=o||{};const t=c.currentTime;
  if(o.gap&&t-(SND.last[n]||-9)<o.gap)return false;
  // 同一種聲音一直重複就越來越小聲，停一下才恢復（打後面幾十隻怪時才不會吵）
  const h=Math.max(0,(SND.h[n]||0)-(t-(SND.last[n]||t))*1.6);SND.h[n]=h+1;SND.last[n]=t;const hv=o.p>1?1:1/(1+h*.22);
  SND.V=SND.V.filter(q=>q.e>t);const p=o.p||0;if(SND.V.length>=sndMax()){const k=SND.V.findIndex(q=>q.p<p);if(k<0)return false;try{SND.V[k].g.gain.setTargetAtTime(0,t,.015);SND.V[k].s.stop(t+.08)}catch(e){}SND.V.splice(k,1)}
  // 同一種聲音的幾個變化輪流播，不連續重複
  let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===SND.n[n])i=(i+1)%L.length;SND.n[n]=i;const q=L[i],r=(o.r||1)*(.96+Math.random()*.08),s=c.createBufferSource(),g=c.createGain(),w=t+(o.at||0);
  s.buffer=B;s.playbackRate.value=r;g.gain.value=(o.v==null?1:o.v)*hv*(G.mode==='run'&&!U?1.3:1);s.connect(g);let z=g;if(o.x!=null&&c.createStereoPanner){z=c.createStereoPanner();z.pan.value=Math.max(-.55,Math.min(.55,(o.x-P.x)/11));g.connect(z)}z.connect(SFX.out);
  s.start(w,Math.max(0,(U?SND.ut0:SND.t0)+q[0]),q[1]);SND.V.push({s,g,p,e:w+q[1]/r});if(SND.log)SND.log.push([n,i,+w.toFixed(3),+g.gain.value.toFixed(3),+r.toFixed(3),o.x!=null?+(o.x-P.x).toFixed(1):0]);return true}

/* ================= 打擊 ================= */
/* 怪物的材質：先看名字，沒有就是骷髏（這款遊戲大多是骨頭） */
const SND_MT=[['stone',/^z(owl|lion)|seraph|golem|goyle|colossus|statue|magmaking|iceguard|lavahulk|coralgiant|crab/],['ghost',/^gwind|hywirl|ghost|wisp|banshee|dustdevil|wraith|spirit|frostghost|sandwraith/],['slime',/^r(tent|maw|eye|pod)|sleepless|jelly|mush|toad|shroom|slime|eel|hydra|puffer|urchin|leech/],['armor',/^z(guard|mirror)|^rface|knight|guard|gladiator|scrapbot|scarab|inquis|templar|warden|goblinking/],['flesh',/^g(crow|rose|bee|scare|bear)|^wasp|^brute|goblin|gshaman|bomber|shaman|hexer|demon|imp|wyrm|dragon|salamander|bat|spider|mimic|worm|drake/]];
const sndMat=e=>{const k=(e.key||e.id||'')+'';return SND.mt[k]||(SND.mt[k]=(SND_MT.find(q=>q[1].test(k))||['bone'])[0])};SND.mt={};
/* 主角的武器：無邊際看派別，章節看拿的武器 */
const SND_W={mage:'magic',necro:'magic',paladin:'chop',ranger:'arrow'};
function sndWpn(){if(G.mode==='endless'&&EN){if(EN.sch==='shade')return'scy';if(EN.sch==='guard')return'blunt';return SND_W[EN.cls]||'magic'}
const R=P.c&&P.c.rig,w=R&&R.L&&R.L.weap||'staff';if(SND.wk!==w){SND.wk=w;const k=rgKind(w);SND.ww=k==='bow'?'arrow':k==='scy'?'scy':k==='chop'?(/hammer/.test(w)?'blunt':'chop'):'magic'}return SND.ww}
function sndHit(cr){const e=SND.e,t=SFX.ctx.currentTime,x=e.x;SND.rec=SND.rec.filter(q=>t-q<.25);const v=1/(1+SND.rec.length*.16);SND.rec.push(t);
  // 範圍傷害已經有自己的法術聲，只補材質
  if(!SND.aoe)snd('w_'+sndWpn(),{v:.6*v,x,gap:.07});snd('m_'+sndMat(e),{v:(SND.aoe?.36:.5)*v,x,gap:.075});if(cr)snd('crit',{v:.62,x,gap:.22,p:1})}

/* ================= 法術與震地 ================= */
/* 元素聲：k 元素、r 範圍（越大越響、越沉）。短時間內太多就自動收小 */
const SND_E={fire:1,ice:.95,bolt:1,zap:.8,poison:.95,water:1,splash:.85,holy:.95,shadow:1,soul:.9,sand:.95,star:.9,bomb:1,slam:1,erupt:1,nova:.9,w_scy:.9};let sndE=[];
function sndEl(k,x,r,o){if(!SND.buf||!SFX.ctx)return;const t=SFX.ctx.currentTime;sndE=sndE.filter(q=>t-q<.16);if(sndE.length>=4)return;const R=Math.max(1,Math.min(5,r||2)),v=(SND_E[k]||.9)*(.42+R*.11)/(1+sndE.length*.3)*((o&&o.v)||1);
  if(snd(k,Object.assign({x,gap:.15,p:1,r:1.1-R*.035},o,{v})))sndE.push(t);SND.bmOk=t}
const SND_P={star:'star',void:'shadow',holy:'holy',soul:'soul',ice:'ice',fire:'fire',spark:'fire',toxic:'poison',rift:'shadow',tide:'shadow',sand:'sand',blood:'w_scy'};
const sndPal=o=>{const c=o.circ&&o.circ[0],s=o.segs&&o.segs[0];return c?[c[0],Math.max(...o.circ.map(q=>q[2]||0))]:s?[(s[0]+s[2])/2,3.4]:[P.x,2]};
{const f=burst;burst=function(o){const[x,r]=sndPal(o);sndEl(SND_P[o.pal]||'star',x,r);return f(o)}}
{const f=ptFx,K={elec:'zap',fireX:'fire',frost:'ice',shadow:'shadow',soul:'soul',boltv:'bolt'};ptFx=function(k,x,z,s,o){const r=f(k,x,z,s,o);if(r&&K[k]&&s>=2)sndEl(K[k],x,s*.42,{v:.8});return r}}
{const f=enFx,K={boom:'fire',frost:'ice',shadow:'shadow',soul:'soul'};enFx=function(k,x,z,s,o){f(k,x,z,s,o);if(K[k]&&!(o&&o.dur<.26)&&s>=3)sndEl(K[k],x,s*.42,{v:.75})}}
{const f=enWave2,K={fire:'fire',ice:'ice',frost:'ice',holy:'holy',soul:'soul',shadow:'shadow'};enWave2=function(x,z,r,k){f(x,z,r,k);if(K[k]&&r>1.2)sndEl(K[k],x,r,{v:.8})}}
{const f=sxPlay,K=['water','zap','splash','water'];sxPlay=function(r,x,z,s,o){const q=f(r,x,z,s,o);if(q)sndEl(K[r]||'water',x,s*.42);return q}}
{const f=spUp,K=['ice','erupt','bolt','soul'];spUp=function(row,x,z,s,o){const q=f(row,x,z,s,o);if(q&&K[row]&&!(o&&o.cell))sndEl(K[row],x,s*.6);return q}}
{const f=spFlat,K={scream:['scream',.75],vortex:['suck',.7],horn:['warhorn',.8],blood:['drain',.8]};spFlat=function(k,x,z,s,o){const q=f(k,x,z,s,o);if(q&&!(o&&o.geo)){const e=K[k];if(e)snd(e[0],{v:e[1],x,gap:.35,p:1});else if(o&&o.at&&/skull|holy|frost|bone/.test(k))snd('charge',{v:.6,x,gap:.3})}return q}}
{const f=bfxBoom;bfxBoom=function(x,z,r,...a){const q=f(x,z,r,...a);if(q)sndEl('bomb',x,r+.8);return q}}
{const f=stxSlam;stxSlam=function(x,z,r,...a){const q=f(x,z,r,...a);if(q)sndEl('slam',x,r+.6);return q}}
/* 發射 */
{const f=eshoot;eshoot=function(e,...a){f(e,...a);snd('launch',{v:e.boss?.7:.45,x:e.x,gap:.13})}}
{const f=enEbolt;enEbolt=function(x,...a){f(x,...a);snd('launch',{v:.45,x,gap:.15})}}
const sndCast=()=>{const w=sndWpn();snd(w==='magic'?'s_cast':w==='arrow'?'s_bow':'s_swing',{v:.7,gap:.12})};
{const f=attack;attack=function(...a){sndCast();return f(...a)}}
{const f=enBolt;enBolt=function(x,z,a,o){f(x,z,a,o);if(x===P.x&&z===P.z)sndCast()}}
/* 丟炸彈的引信、回血 */
{const f=throwBomb;throwBomb=function(e,...a){snd('fuse',{v:.8,x:e.x,gap:.2});return f(e,...a)}}
{const f=healP;healP=function(n,silent,raw){const h0=RUN&&RUN.hp;f(n,silent,raw);if(RUN&&!silent&&RUN.hp-h0>RUN.maxHp*.08)snd('heal',{v:.8,gap:.8,p:1})}}

/* ================= 情境：現在打的是誰 ================= */
const sndCtx=(e,o,f)=>{const a=SND.e,b=SND.aoe;SND.e=e;SND.aoe=o&&(o.src&&o.src!=='bolt'||o.x!=null&&o.s!=='g');try{return f()}finally{SND.e=a;SND.aoe=b}};
{const f=hitEnemy;hitEnemy=function(e,b,a,c,o){return sndCtx(e,o,()=>f(e,b,a,c,o))}}
{const f=enHit;enHit=function(e,m,o){return sndCtx(e,o,()=>f(e,m,o))}}
{const f=killEnemy;killEnemy=function(e,s){return sndCtx(e,null,()=>f(e,s))}}
{const f=enKill;enKill=function(e){return sndCtx(e,null,()=>f(e))}}

/* ================= 首領 ================= */
const SND_R={beast:/wyrm|hydra|dragon|salamander|scarab|mush/,demon:/demon|magma|goblin/},sndRoar=(id,at,v)=>snd('r_'+(SND_R.beast.test(id)?'beast':SND_R.demon.test(id)?'demon':'undead'),{v:v||.85,p:2,gap:1.5,at:at||0});
const sndDuck=(k,d)=>{if(BGM.dk&&SFX.ctx){const g=BGM.dk.gain,t=SFX.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.03);g.setTargetAtTime(1,t+d,.5)}};
{const f=drLand;drLand=function(e){f(e);sndRoar(e.key||e.id,.35)}}
{const f=phStart;phStart=function(e){SND.bmOk=SFX.ctx?SFX.ctx.currentTime:0;f(e);snd('bs_phase',{p:2,gap:1});sndDuck(.45,1.6);sndRoar(e.key||e.id,.5,.7)}}

/* ================= 接手 sfx() ================= */
/* 通用的「轟」先等一下：同一瞬間畫面已經有元素聲，就不再疊一個 */
function sndBoom(k){if(SND.bm){SND.bm=Math.min(SND.bm,k);return}SND.bm=k;const b=SND.ex;queueMicrotask(()=>{const q=SND.bm;SND.bm=null;const t=SFX.ctx.currentTime;if(t-(SND.bmOk||-9)<.05)return;snd(b&&q<1.1?'bomb':'slam',{v:q>=1.4?.32:q>=1.15?.5:q>1?.62:.85,gap:.09,p:1,r:.86+q*.13})})}
{const f=explode;explode=function(...a){SND.ex=1;try{return f(...a)}finally{SND.ex=0}}}
const SND_X={hit:k=>SND.e?sndHit(0):snd('w_blunt',{v:.55,gap:.08}),crit:k=>SND.e?sndHit(1):sndBoom(1.1),kill:k=>{const e=SND.e;snd('k_'+(e?sndMat(e):'bone'),{v:.72,x:e?e.x:null,gap:.06,p:1})},
  elite:k=>{const e=SND.e;if(e&&(!e.boss||e.dead||e.st==='dead'||e.hp<=0)){if(e.boss){snd('bs_die',{p:2,gap:1});sndDuck(.35,2.2)}else snd('elitek',{v:.9,x:e.x,p:2,gap:.1})}else snd('dread',{v:.85,p:2,gap:.4})},
  boom:k=>sndBoom(k||1),hurt:()=>snd('hurt',{v:1,p:2,gap:.12}),land:k=>{if(k)return snd('slam',{v:.6,p:1,gap:.1});snd('bs_land',{p:2,gap:.4});sndDuck(.4,1.1)},dash:()=>snd('dash',{v:.9,p:1,gap:.08}),
  phase:()=>{SND.bmOk=SFX.ctx.currentTime;snd('bs_phase',{p:2,gap:1});sndDuck(.45,1.6);if(EN&&EN.boss)sndRoar(EN.boss.id,.5,.7)},arrive:()=>{SND.bmOk=SFX.ctx.currentTime;snd('bs_land',{p:2,gap:.4});sndDuck(.4,1.1);if(EN&&EN.boss)sndRoar(EN.boss.id,.35)}};
{const f=sfx;sfx=function(n,k){const q=SND_X[n];if(q&&SND.buf&&sfxOn()&&SFX.ctx&&SFX.ctx.state==='running'){try{q(k)}catch(e){}return}
  if(n==='phase'||n==='arrive'){f('elite');f('boom');return}f(n,k)}}
