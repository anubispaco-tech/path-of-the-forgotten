/* 被遺忘者之路 · 背景音樂（v1.17.0）
 * 曲子由 tools/compose.py 產生（FluidR3_GM 音色，MIT 授權，見 assets/audio/LICENSE-FluidR3.txt）
 * 依場景自動切換：營地 camp、關卡 stage、無盡雪原 snow、首領戰 boss；用到才下載，記憶體最多留兩首 */
'use strict';
const BGM={buf:{},ld:{},cur:null,k:'',use:[],vol:.5};
const bgmOn=()=>!SAVE||SAVE.bgm!==false;
function bgmWant(){if(!SAVE||!bgmOn()||document.hidden)return'';const m=G.mode;
  if(m==='endless')return EN&&(EN.intro||EN.boss)?'boss':rgNow().bgm;
  if(m==='run'&&RUN)return enemies.some(e=>e.boss&&!e.dead)?'boss':'stage';
  return m==='hub'||m==='title'?'camp':BGM.k}
function bgmLoad(k){if(BGM.buf[k]||BGM.ld[k]||!SFX.ctx)return;BGM.ld[k]=1;fetch('assets/audio/bgm_'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>SFX.ctx.decodeAudioData(b,y,n))).then(b=>{BGM.buf[k]=b;BGM.ld[k]=0;BGM.use=BGM.use.filter(x=>x!==k).concat(k);while(BGM.use.length>2){const o=BGM.use.find(x=>x!==BGM.k&&x!==k);if(!o)break;delete BGM.buf[o];BGM.use=BGM.use.filter(x=>x!==o)}bgmTick()}).catch(()=>{setTimeout(()=>{BGM.ld[k]=0},15000)})}
function bgmStop(f){const c=BGM.cur;if(!c)return;BGM.cur=null;BGM.k='';const t=SFX.ctx.currentTime;try{c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,f/3);c.s.stop(t+f*1.6)}catch(e){}}
function bgmTick(){const c=SFX.ctx;if(!c||c.state!=='running')return;const k=bgmWant();
  if(k!==BGM.k){if(!k){bgmStop(.5);return}if(!BGM.buf[k]){bgmLoad(k);if(BGM.cur&&k==='boss')BGM.cur.g.gain.setTargetAtTime(.25,c.currentTime,.4);return}
    bgmStop(k==='boss'?.5:1.6);const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=BGM.buf[k];s.loop=true;s.loopStart=.15;s.loopEnd=.15+BGM_L[k];if(!BGM.out){BGM.lp=c.createBiquadFilter();BGM.lp.type='lowpass';BGM.lp.frequency.value=18000;BGM.out=c.createGain();BGM.out.gain.value=BGM.vol;BGM.lp.connect(BGM.out);BGM.out.connect(c.destination)}
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(k==='boss'?.12:1.8));s.connect(g);g.connect(BGM.lp);s.start(t,.15);BGM.cur={s,g};BGM.k=k;BGM.use=BGM.use.filter(x=>x!==k).concat(k)}
  if(BGM.lp){const p=(G.mode==='run'||G.mode==='endless')&&G.paused&&!(typeof EN!=='undefined'&&EN&&EN.intro);if(p!==BGM.p){BGM.p=p;BGM.lp.frequency.setTargetAtTime(p?700:18000,c.currentTime,.15);BGM.out.gain.setTargetAtTime(BGM.vol*(p?.7:1)*(G.mode==='hub'?1:.9),c.currentTime,.2)}}
  /* 首領曲先備好，登場時才不會慢半拍 */if((k==='snow'||k==='stage'||k==='lava'||k==='desert')&&BGM.use.length<2)bgmLoad('boss')}
setInterval(bgmTick,200);
function bgmSet(v){SAVE.bgm=v;save();bgmTick();bgmSync()}
const bgmRow=()=>h('div',{cls:'qrow bgmRow'},h('span',null,'音樂'),h('div',{cls:'seg'},...[['1','開'],['0','關']].map(([v,n])=>h('button',{type:'button','data-v':v,on:{click:()=>bgmSet(v==='1')}},n))));
function bgmSync(){document.querySelectorAll('.bgmRow button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===bgmOn()));const b=$('bgmBtn');if(b){b.classList.toggle('off',!bgmOn());b.setAttribute('aria-label',bgmOn()?'關閉音樂':'開啟音樂')}}
(()=>{const s=$('sfxSeg');if(s)s.closest('.qrow').after(bgmRow());const a=document.querySelector('.hubTop .cur');if(a){const b=h('button',{type:'button',id:'bgmBtn',on:{click:()=>bgmSet(!bgmOn())}});b.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v11.5"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="16.5" cy="15.8" r="2.6"/><path class="x" d="M3 3l18 18"/></svg>';a.append(b)}addEventListener('load',()=>setTimeout(bgmSync,700));$('pauseBtn').addEventListener('click',bgmSync)})();
const _bgPause=enPause;enPause=function(){_bgPause();const o=$('enCh');if(o&&!o.hidden){const s=o.querySelector('.saveNote');if(s&&!o.querySelector('.bgmRow')){s.after(bgmRow());bgmSync()}}};
