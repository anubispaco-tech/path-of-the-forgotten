/* 被遺忘者之路 · 背景音樂（v1.17.0）
 * 曲子由 tools/compose.py 產生（FluidR3_GM 音色，MIT 授權，見 assets/audio/LICENSE-FluidR3.txt）
 * 依場景自動切換：營地 camp、關卡 stage、無盡雪原 snow、首領戰 boss；用到才下載，記憶體最多留兩首 */
'use strict';
const BGM={buf:{},ld:{},cur:null,k:'',use:[],vol:.5};
const bgmOn=()=>!SAVE||SAVE.bgm!==false;
function bgmWant(){if(!SAVE||!bgmOn()||document.hidden)return'';const m=G.mode;if(m==='run'||m==='endless')BGM.md=m;
  if(m==='endless')return EN&&(EN.intro||EN.boss)?bgmBoss(EN,EN.t>0?EN.wave:0):rgNow().bgm;
  if(m==='run'&&RUN){const st=RUN.stage,t=st.type;return enemies.some(e=>e.boss&&!e.dead)?(st.id==='c10'?'epicf':bgmBoss(RUN,RUN.roomN)):RUN.tw||t==='tower'||t==='arena'?'tower':/^c([6-9]|1[01])$/.test(st.id)?'stage2':'stage'}
  return m==='hub'||m==='title'?bgmCamp():BGM.k}
/* 首領曲兩首輪流：同一場戰鬥固定，下一場換另一首 */
function bgmBoss(o,key){if(o._bk!==key){o._bk=key;BGM.bn=(BGM.bn||0)+1}return BGM.bn%2?'epic1':'epic2'}
const bgmNext=()=>RUN&&G.mode==='run'&&RUN.stage.id==='c10'?'epicf':((BGM.bn||0)+1)%2?'epic1':'epic2';
/* 營地兩首輪流：每次從戰鬥回來換一首 */
function bgmCamp(){if(BGM.md!=='hub'){BGM.md='hub';BGM.cn=(BGM.cn==null?Math.random()*2|0:BGM.cn+1)}return BGM.cn%2?'camp2':'camp'}
function bgmLoad(k){if(BGM.buf[k]||BGM.ld[k]||!SFX.ctx)return;BGM.ld[k]=1;fetch('assets/audio/bgm_'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>SFX.ctx.decodeAudioData(b,y,n))).then(b=>{BGM.buf[k]=b;BGM.ld[k]=0;BGM.use=BGM.use.filter(x=>x!==k).concat(k);while(BGM.use.length>2){const o=BGM.use.find(x=>x!==BGM.k&&x!==k);if(!o)break;delete BGM.buf[o];BGM.use=BGM.use.filter(x=>x!==o)}bgmTick()}).catch(()=>{setTimeout(()=>{BGM.ld[k]=0},15000)})}
function bgmStop(f){const c=BGM.cur;if(!c)return;BGM.cur=null;BGM.k='';const t=SFX.ctx.currentTime;try{c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,f/3);c.s.stop(t+f*1.6)}catch(e){}}
function bgmTick(){const c=SFX.ctx;if(!c||c.state!=='running')return;const k=bgmWant();
  if(k!==BGM.k){if(!k){bgmStop(.5);return}if(!BGM.buf[k]){bgmLoad(k);if(BGM.cur&&/^epic/.test(k))BGM.cur.g.gain.setTargetAtTime(.25,c.currentTime,.4);return}
    bgmStop(/^epic/.test(k)?.5:1.6);const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=BGM.buf[k];s.loop=true;s.loopStart=.15;s.loopEnd=.15+BGM_L[k];if(!BGM.out){BGM.lp=c.createBiquadFilter();BGM.lp.type='lowpass';BGM.lp.frequency.value=18000;BGM.out=c.createGain();BGM.out.gain.value=BGM.vol;BGM.lp.connect(BGM.out);BGM.out.connect(c.destination)}
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(/^epic/.test(k)?.12:1.8));s.connect(g);g.connect(BGM.lp);s.start(t,.15);BGM.cur={s,g};BGM.k=k;BGM.use=BGM.use.filter(x=>x!==k).concat(k)}
  if(BGM.lp){const p=(G.mode==='run'||G.mode==='endless')&&G.paused&&!(typeof EN!=='undefined'&&EN&&EN.intro);if(p!==BGM.p){BGM.p=p;BGM.lp.frequency.setTargetAtTime(p?700:18000,c.currentTime,.15);BGM.out.gain.setTargetAtTime(BGM.vol*(p?.7:1)*(G.mode==='hub'?1:.9),c.currentTime,.2)}}
  /* 首領曲先備好，登場時才不會慢半拍 */if(/^(snow|stage2?|lava|desert|tower)$/.test(k)&&!BGM.buf[bgmNext()])bgmLoad(bgmNext())}
setInterval(()=>bgmTick(),200);
function bgmSet(v){SAVE.bgm=v;save();bgmTick();bgmSync()}
const bgmRow=()=>h('div',{cls:'qrow bgmRow'},h('span',null,'音樂'),h('div',{cls:'seg'},...[['1','開'],['0','關']].map(([v,n])=>h('button',{type:'button','data-v':v,on:{click:()=>bgmSet(v==='1')}},n))));
function bgmSync(){document.querySelectorAll('.bgmRow button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===bgmOn()));const b=$('bgmBtn');if(b){b.classList.toggle('off',!bgmOn());b.setAttribute('aria-label',bgmOn()?'關閉音樂':'開啟音樂')}}
(()=>{const s=$('sfxSeg');if(s)s.closest('.qrow').after(bgmRow());const a=document.querySelector('.hubTop .cur');if(a){const b=h('button',{type:'button',id:'bgmBtn',on:{click:()=>bgmSet(!bgmOn())}});b.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v11.5"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="16.5" cy="15.8" r="2.6"/><path class="x" d="M3 3l18 18"/></svg>';a.append(b)}addEventListener('load',()=>setTimeout(bgmSync,700));$('pauseBtn').addEventListener('click',bgmSync)})();
const _bgPause=enPause;enPause=function(){_bgPause();const o=$('enCh');if(o&&!o.hidden){const s=o.querySelector('.saveNote');if(s&&!o.querySelector('.bgmRow')){s.after(bgmRow());bgmSync()}}};

/* 首領狂暴：音樂升高半音、加快 6%；最終王每個階段再往上推 */
const bgmHeat=()=>{if(G.mode==='endless'&&EN&&EN.boss){const b=EN.boss;return b.id==='tombking'?(b.kp||0)*.5:b.rg?1:0}if(G.mode==='run'&&RUN){const b=enemies.find(e=>e.boss&&!e.dead);return b&&b.max&&b.hp/b.max<.4?1:0}return 0};
{const f=bgmTick;let h0=0;bgmTick=function(){f();const c=BGM.cur;if(!c||!SFX.ctx)return;const h=/^epic/.test(BGM.k)?bgmHeat():0;if(h===h0&&c.h===h)return;h0=c.h=h;c.s.playbackRate.setTargetAtTime(1+.0595*h,SFX.ctx.currentTime,h?.5:.2)}}
