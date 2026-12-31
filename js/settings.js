/* 被遺忘者之路 · 設定頁、新版本提示（v1.38.0）
 * 起因：Yomi 希望點左上角等級那裡就能管帳號與遊玩設定；iPhone 從背景切回來不會重新載入，拿不到新版 */
'use strict';
const stSeg=(L,cur,fn)=>{const b=h('div',{cls:'seg'},...L.map(([k,t])=>h('button',{type:'button',cls:k===cur?'on':'',on:{click:e=>{for(const x of b.children)x.classList.toggle('on',x===e.currentTarget);fn(k)}}},t)));return b};
const stRow=(t,...r)=>h('div',{cls:'stRow'},h('span',null,t),...r),stHit=s=>{const e=document.querySelector(s);if(e){e.click();return true}return false};
const ON=[['1','開'],['0','關']];
function settingsModal(){const inp=h('input',{type:'text',id:'wName',cls:'stName',maxlength:'10',placeholder:'無名的被遺忘者',autocomplete:'off','aria-label':'名字'});inp.value=SAVE.tname||'';
  const keep=()=>{const v=inp.value.trim().slice(0,10);if(v===(SAVE.tname||''))return;if(v)SAVE.tname=v;else delete SAVE.tname;save();renderHub()};inp.addEventListener('change',keep);inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')inp.blur()});
  const st=h('small',{id:'stCb'},'');const out=()=>{keep();closeModal()};
  showModal(cbHd('設定','Lv '+SAVE.lvl+(G.mode==='hub'?'　'+(cbInfo(SAVE).c)+' / 10 章':'')),
    h('h3',{cls:'stH'},'帳號'),stRow('名字',inp),stRow(h('span',null,'存檔備份',st),cbB('備份與還原','ghost',()=>{keep();backupModal()})),
    stRow(h('span',null,'傳送遊玩紀錄',h('small',null,'關卡進度與技能選擇，用來調整難度')),stSeg(ON,SAVE.telOff?'0':'1',k=>{SAVE.telOff=k==='0';save()})),
    h('h3',{cls:'stH'},'聲音'),stRow('音樂',stSeg(ON,bgmOn()?'1':'0',k=>bgmSet(k==='1'))),stRow('音效',stSeg(ON,sfxOn()?'1':'0',k=>{stHit('#sfxSeg [data-v="'+(k==='1'?'on':'off')+'"]')||(SAVE.sfx=k==='1',save())})),
    h('h3',{cls:'stH'},'畫面'),stRow(h('span',null,'特效',h('small',null,'覺得太花或會卡，選精簡')),stSeg([['lo','精簡'],['mid','標準'],['hi','華麗']],SAVE.fxl||'mid',k=>{stHit('#fxSeg [data-f="'+k+'"]')||(SAVE.fxl=k,save())})),
    stRow('畫質',stSeg([['low','省電'],['mid','標準'],['high','精緻']],SAVE.q||'mid',k=>{stHit('#qSeg [data-q="'+k+'"]')})),
    DK.on?stRow(h('span',null,'電腦版營地',h('small',null,'走動：場景裡的地點就是功能')),stSeg([['1','走動'],['0','傳統']],CP.flag?'1':'0',k=>cpSet(k==='1'))):null,
    h('div',{cls:'row'},cbB('完成','pri',out)),h('button',{type:'button',cls:'wLink cbNo',on:{click:async e=>{const b=e.currentTarget;b.textContent='檢查中…';const r=await upCheck(1);if(b.isConnected)b.textContent=r==='new'?'有新版本，點這裡更新':r==='same'?'已經是最新版 v'+TEL_VER:'連不上網路';if(r==='new')b.onclick=upGo}}},'版本 v'+TEL_VER+'，檢查更新'));
  const t=()=>{if(!st.isConnected)return;const L=cbLoc();st.textContent=CB.ok===false?'只有長存檔碼':SAVE.cbs===1?(L.code===SAVE.cbc&&L.at?'自動，上次 '+cbWhen(L.at):'還沒備份成功'):'尚未開啟'};t();if(TEL_URL)cbPing().then(t)}
/* 整塊等級、名字都能點 */
(()=>{const a=document.querySelector('.hubTop .acct');if(!a)return;a.setAttribute('role','button');a.setAttribute('tabindex','0');a.setAttribute('aria-label','設定');const g=h('i',{id:'stGear','aria-hidden':'true'});g.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6zm9.4 5.5v-3.4l-2.5-.5-.8-1.9 1.4-2.1-2.4-2.4-2.1 1.4-1.9-.8-.5-2.5h-3.4l-.5 2.5-1.9.8-2.1-1.4-2.4 2.4 1.4 2.1-.8 1.9-2.5.5v3.4l2.5.5.8 1.9-1.4 2.1 2.4 2.4 2.1-1.4 1.9.8.5 2.5h3.4l.5-2.5 1.9-.8 2.1 1.4 2.4-2.4-1.4-2.1.8-1.9z"/></svg>';a.querySelector('.lvBadge').append(g);
  a.addEventListener('click',()=>{if(SAVE&&G.mode==='hub')settingsModal()});a.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}})})();

/* ================= 新版本 ================= */
let upT=0,upNew=0;
async function upCheck(f){if(!f&&Date.now()-upT<120e3)return;upT=Date.now();try{const t=await(await fetch('sw.js?t='+upT,{cache:'no-store'})).text(),m=/pof-v([\d.]+)/.exec(t);if(!m)return'err';const a=m[1].split('.').map(Number),b=TEL_VER.split('.').map(Number);let d=0;for(let i=0;i<3&&!d;i++)d=(a[i]||0)-(b[i]||0);if(d>0){upNew=1;upShow();return'new'}return'same'}catch(e){return'err'}}
function upGo(){if(typeof RUN!=='undefined'&&RUN&&!RUN.ended&&G.mode==='run')return;save();location.reload()}
/* 只在營地、標題頁出現，不打斷戰鬥 */
function upShow(){let b=$('upBar');const ok=upNew&&!window.__noRender&&(G.mode==='hub'||!$('title').hidden);if(!ok){if(b)b.remove();return}if(b)return;b=h('button',{type:'button',id:'upBar',on:{click:upGo}},'有新版本，點這裡更新');document.body.append(b)}
{const f=renderHub;renderHub=function(){const r=f.apply(this,arguments);upShow();return r}}
{const f=startRun;startRun=function(){const b=$('upBar');if(b)b.remove();return f.apply(this,arguments)}}
{const f=enStart;enStart=function(){const b=$('upBar');if(b)b.remove();return f.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>upCheck(),800)});
setInterval(()=>{if(!document.hidden&&G.mode==='hub')upCheck()},600e3);
