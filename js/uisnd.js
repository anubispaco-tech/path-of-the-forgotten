/* 被遺忘者之路 · 介面音效與戰況音樂（v1.50.0）
 * 介面：按鈕依材質（骨片、木板、鐵條、石板）出聲，視窗像石板落下；素材 assets/audio/ui1.mp3（tools/build_sfx.py 的第 4 段）
 * 戰況：背景音樂疊一層即時排拍的戰鼓，怪越多越密；清完房間音樂退到遠處；生命 30% 以下變悶，配合心跳 */
'use strict';
const UIS={n:0,lv:0,dn:0,next:0,bar:-1,st:'',p:null};
const uiSnd=(n,o)=>{const r=snd(n,o);if(r)UIS.n++;return r};
/* ---------- 接手原本的合成音 ---------- */
const UI_X={coin:k=>['u_coin',{v:.7,gap:.05}],shard:k=>['u_shard',{v:.85,gap:.08}],xp:k=>['u_xp',{v:.75,gap:.11,r:k>1?Math.min(1.25,k*.86):1}],lvl:()=>['u_lvl',{v:.9,gap:.25,p:2}],pick:()=>['u_pick',{v:.85,gap:.1,p:1}],streak:()=>['u_horn',{v:.8,gap:.5,p:2}],
  stamp:()=>['u_stamp',{v:.95,gap:.08,p:1}],gather:()=>['u_gather',{v:.9,gap:.3,p:1}],whoosh:()=>['u_step',{v:1.1,gap:.15,p:1}],step:()=>['u_step',{v:.85,gap:.12}],door:()=>['u_door',{v:.85,gap:.4,p:1}],forge:k=>['u_anvil',{v:.85,gap:.06,p:1,r:k?Math.max(.85,Math.min(1.2,k)):1}],
  forgeBig:()=>['u_forge',{v:.85,gap:.2,p:2}],rare:k=>['u_rare',{v:.9,gap:.2,p:2,r:k||1}],heart:()=>['u_heart',{v:1,gap:.3,p:2}],drop:k=>['u_stone',{v:.9,gap:.05}]};
{const f=sfx;sfx=function(n,k){const q=UI_X[n];if(q&&SND.ubuf&&sfxOn()&&SFX.ctx&&SFX.ctx.state==='running'){UIS.n++;if(n==='pick'&&performance.now()-(UIS.eq||-999)<80)return;const[a,o]=q(k);snd(a,o);return}if(q)UIS.n++;return f(n,k)}}
/* ---------- 按鈕 ---------- */
function uiKind(b){const c=getComputedStyle(b),s=(c.borderImageSource||'')+(c.backgroundImage||'');return/uk_bone/.test(s)?'u_bone':/uk_iron|uk_slate/.test(s)||/關閉|返回|取消/.test(b.textContent)&&b.textContent.length<6?'u_iron':/uk_wood|uk_moss|uk_plate/.test(s)?'u_wood':'u_stone'}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,[role=button],summary,label,.it,.tnode,.card,.pk,.lg');if(!b||!SND.ubuf)return;
  // 戰鬥中的衝刺與技能鍵有自己的聲音
  if((G.mode==='run'||G.mode==='endless')&&!G.paused&&!document.querySelector('.ov:not([hidden])'))return;
  const n=UIS.n,k=uiKind(b);setTimeout(()=>{if(UIS.n===n)uiSnd(k,{v:.75,gap:.04})},0)},true);
/* ---------- 視窗、提示、裝備 ---------- */
{const f=showModal;showModal=function(...k){const was=!$('modal').hidden,r=f(...k);if(!was)uiSnd('u_open',{v:.75,gap:.2});return r}}
{const f=closeModal;closeModal=function(){const was=!$('modal').hidden,r=f();if(was)uiSnd('u_close',{v:.75,gap:.15});return r}}
{const f=toast;toast=function(t){if(G.mode==='hub'&&/不足|不夠|無法|還沒|尚未|已滿|已達上限|次數用完/.test(t))uiSnd('u_deny',{v:.85,gap:.2,p:1});return f(t)}}
{const f=equipIt;equipIt=function(it){const c=eqOf(it.slot);const r=f(it);if(c!==it){UIS.eq=performance.now();uiSnd(it.slot==='weapon'?'u_blade':/ring|neck|amulet/.test(it.slot)?'u_ring':'u_mail',{v:.85,gap:.12,p:1})}return r}}
/* ---------- 結算 ---------- */
const uiEnd=w=>{uiSnd(w?'u_win':'u_lose',{v:.9,p:2,gap:2,at:.15});sndDuck(.3,w?2.4:3)};
{const f=endRun;endRun=function(w){const go=RUN&&!RUN.ended&&!RUN.quick,r=f(w);if(go&&RUN&&RUN.ended)uiEnd(w);return r}}
{const f=enEnd;enEnd=function(w){const go=EN&&EN.state!=='end',r=f(w);if(go&&EN&&EN.state==='end')uiEnd(w);return r}}
{const f=dgEnd;dgEnd=function(){const go=EN&&EN.state!=='end';const r=f();if(go)uiEnd(0);return r}}

/* ================= 戰況音樂 ================= */
const MX_BPM={stage:108,stage2:122,snow:126,lava:116,desert:104,tower:100,dodge:140,drown:72,temple:88,rift:76};
/* 每小節 16 格：[鼓, 格, 力道] */
const MX_P=[[],[['t_low',0,.85],['t_low',10,.45]],[['t_low',0,.9],['t_mid',6,.5],['t_low',8,.75],['t_mid',12,.5],['t_rim',14,.4]],[['t_low',0,1],['t_mid',3,.4],['t_mid',6,.55],['t_low',8,.85],['t_rim',10,.45],['t_mid',11,.4],['t_mid',12,.6],['t_mid',14,.6],['t_rim',15,.5]]],MX_F=[['t_low',0,1],['t_mid',4,.5],['t_low',8,.8],['t_mid',10,.45],['t_mid',12,.55],['t_mid',13,.6],['t_mid',14,.7],['t_low',15,.75]];
/* 戰況：0 平常 1 開打 2 激烈 3 被包圍 */
function mxLv(){if(G.paused)return UIS.lv;if(G.mode==='endless'&&EN){if(EN.dg)return EN.state!=='fight'?0:EN.t<20?1:EN.t<60?2:3;if(EN.state!=='fight')return 0;const n=EN.en.length;return n<16?0:n<36?1:n<56?2:3}
  if(G.mode==='run'&&RUN&&!RUN.ended){let n=0,el=0;for(const e of enemies)if(!e.dead){n++;if(e.elite)el=1}if(!n)return 0;return Math.min(3,(n<3?0:n<7?1:n<13?2:3)+(STK.n>=25?1:0)||0)||(el?1:0)}return 0}
function mxState(){if(G.mode==='endless'&&EN&&!EN.dg)return EN.state==='fight'&&EN.hp/EN.max<.3?'low':'';if(G.mode==='run'&&RUN&&!RUN.ended){if(RUN.hp/RUN.maxHp<.3)return'low';return RUN.state!=='fight'&&!enemies.some(e=>!e.dead)?'calm':''}return''}
function mxDrum(n,t,v){const c=SFX.ctx,L=SND_U[n],q=L[Math.random()*L.length|0],s=c.createBufferSource(),g=c.createGain();if(!BGM.dr){BGM.dr=c.createGain();BGM.dr.gain.value=.55;BGM.dr.connect(BGM.lp)}s.buffer=SND.ubuf;s.playbackRate.value=.98+Math.random()*.04;g.gain.value=v*(.92+Math.random()*.16);s.connect(g);g.connect(BGM.dr);s.start(t,SND.ut0+q[0],q[1]);if(SND.log)SND.log.push(['@'+n,UIS.lv,+t.toFixed(3),+v.toFixed(2),1,0])}
function mxTick(){const c=SFX.ctx,q=BGM.cur;if(!c||c.state!=='running'||!q||!BGM.lp)return;const T=c.currentTime;
  const st=BGM.p?'':mxState();if(st!==UIS.st||BGM.p!==UIS.p||BGM.re){UIS.st=st;UIS.p=BGM.p;BGM.re=0;if(!BGM.p){const s=st==='low'?[1700,.9,.3]:st==='calm'?[1900,.72,.5]:[18000,1,.25];BGM.lp.frequency.setTargetAtTime(s[0],T,s[2]);BGM.out.gain.setTargetAtTime(BGM.vol*s[1]*(G.mode==='hub'?1:.9),T,s[2])}}
  const bpm=MX_BPM[BGM.k];if(!bpm||!SND.ubuf||q.t0==null){UIS.bar=-1;UIS.lv=0;return}
  // 瀏覽器若沒有去掉 mp3 開頭的編碼留白，音樂會晚約 25 毫秒，這裡補回來
  const ex=q.s.buffer.duration-(BGM_L[BGM.k]+.6)>.02?.025:0,bar=240/bpm,z=q.t0+.15+ex;
  let b=Math.ceil((T+.03-z)/bar);if(UIS.q!==q){UIS.q=q;UIS.bar=b-1}b=Math.max(b,UIS.bar+1);
  if(z+b*bar>T+.32)return;   // 快到下一小節才排，強弱在小節線上切換
  UIS.bar=b;const w=mxLv();if(w>=UIS.lv){UIS.lv=w;UIS.dn=0}else if(++UIS.dn>=2){UIS.lv--;UIS.dn=0}if(G.paused||!UIS.lv)return;
  for(const[n,i,v]of(UIS.lv>=2&&b%4===3?MX_F:MX_P[UIS.lv]))mxDrum(n,z+(b+i/16)*bar,v*(.62+UIS.lv*.1))}
{const f=bgmTick;bgmTick=function(){f();mxTick()}}
