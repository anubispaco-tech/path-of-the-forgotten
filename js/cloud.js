/* 被遺忘者之路 · 存檔保護（v1.37.0）
 * 雲端備份＋還原碼，後端在 gas/Code.gs 的 cloud_（試算表 Saves 頁）
 * SAVE.cbc 還原碼、SAVE.cbs 1 開啟 0 關閉（沒有值＝還沒問過）；這支裝置自己的紀錄放 pof_cloud，不跟著存檔走
 * 後台還沒換新版時（ping 沒有 cloud）整套不出現，只剩原本的存檔碼 */
'use strict';
const CB={gap:240e3,min:20e3,busy:0,ok:null,last:0,t:0,KEY:'pof_cloud',UNDO:'pof_save_undo',st:''};
const cbLoc=()=>{try{return JSON.parse(localStorage.getItem(CB.KEY)||'null')||{}}catch(e){return{}}};
const cbPut=o=>{try{localStorage.setItem(CB.KEY,JSON.stringify(Object.assign(cbLoc(),o)))}catch(e){}};
const cbRnd=(n,A)=>{const u=new Uint8Array(n);crypto.getRandomValues(u);return[...u].map(v=>A[v%A.length]).join('')};
const CB_A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',cbCodeNew=()=>'BONE-'+cbRnd(4,CB_A)+'-'+cbRnd(4,CB_A);
const cbDev=()=>{let d=cbLoc().dev;if(!d){d='d'+cbRnd(10,'abcdefghijkmnpqrstuvwxyz23456789');cbPut({dev:d})}return d};
/* 打字容錯：小寫、沒打橫線、沒打 BONE、全形、0 和 O、1 和 I 混用（碼裡沒有 0、1、I、O） */
const cbNorm=s=>{let t=String(s||'').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');if(t.length===12&&/^B[O0]NE/.test(t))t=t.slice(4);return t.length===8&&/^[A-HJ-NP-Z2-9]{8}$/.test(t)?'BONE-'+t.slice(0,4)+'-'+t.slice(4):''};
const cbHash=s=>{let a=5381;for(let i=0;i<s.length;i++)a=(a*33^s.charCodeAt(i))|0;return a+':'+s.length};
const cbInfo=S=>{const c=Object.keys(S.clear||{}).filter(k=>/^c\d+$/.test(k)&&S.clear[k]).length;return{n:String(S.tname||'').slice(0,10),c,g:(S.inv||[]).length,en:S.en&&S.en.wave||0,tw:S.tower&&S.tower.best||0}};
const cbReady=()=>SAVE&&SAVE.cbs===1&&SAVE.runs>0&&!window.__noRender&&TEL_URL;

/* 壓縮：能用瀏覽器內建就壓，不能就原樣編碼 */
const cbB64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},cbU8=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
async function cbPack(t){const u=new TextEncoder().encode(t);try{if(window.CompressionStream){const b=await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return'z:'+cbB64(new Uint8Array(b))}}catch(e){}return'j:'+cbB64(u)}
async function cbOpen(d){const u=cbU8(d.slice(2));if(d[0]==='z'){if(!window.DecompressionStream)throw new Error('old');return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}return new TextDecoder().decode(u)}
async function cbCall(o,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||20000);try{const r=await fetch(TEL_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o),signal:c.signal});return await r.json()}finally{clearTimeout(t)}}
async function cbPing(){if(CB.ok||CB.ok===false&&Date.now()-CB.pt<60e3)return CB.ok;CB.pt=Date.now();try{const r=await(await fetch(TEL_URL+'?action=ping')).json();CB.ok=!!(r&&r.cloud)}catch(e){return false}return CB.ok}

/* ================= 上傳 ================= */
async function cbSave(o){o=o||{};if(!cbReady()||CB.busy)return'skip';if(!SAVE.cbc){SAVE.cbc=cbCodeNew();save()}
  const s=JSON.stringify(SAVE),hs=cbHash(s),L=cbLoc();if(L.fz&&L.code===SAVE.cbc)o.force=1;if(!o.force&&!o.now&&L.h===hs&&L.code===SAVE.cbc)return'same';if(CB.cf&&!o.force)return'cf';
  CB.busy=1;CB.last=Date.now();cbStat();try{if(!o.hide&&!await cbPing())return'off';const code=SAVE.cbc,rev='r'+Date.now().toString(36)+cbRnd(5,'abcdefghijkmnpqrstuvwxyz');
    const b={op:'save',code,rev,dev:cbDev(),base:L.code===code?L.rev||'':'',lvl:SAVE.lvl,runs:SAVE.runs,info:cbInfo(SAVE),force:o.force?1:0,data:await cbPack(s)};
    if(o.hide){const t=JSON.stringify(b);if(t.length<6e4&&navigator.sendBeacon)navigator.sendBeacon(TEL_URL,new Blob([t],{type:'text/plain'}));return'sent'}
    const r=await cbCall(b,30000);if(r&&r.ok){cbPut({code,rev,at:Number(r.at)||Date.now(),h:hs,fz:0});CB.err='';CB.cf=null;return'ok'}
    if(r&&(r.error==='other'||r.error==='back')){CB.cf=r.cloud;CB.cfk=r.error;cbConflict();return'cf'}
    CB.err=r&&r.error==='full'?'備份空間已滿，請告訴作者':'備份失敗，稍後會再試';return'err'}
  catch(e){CB.err='連不上網路，稍後會再試';return'err'}finally{CB.busy=0;cbStat()}}
/* 時機：結算後、回到營地、離開遊戲。平常至少隔 4 分鐘，重要時刻隔 20 秒 */
function cbTick(imp){if(!cbReady())return;const w=(imp?CB.min:CB.gap)-(Date.now()-CB.last);clearTimeout(CB.t);CB.t=setTimeout(()=>{if(document.hidden)return;if(G.mode==='run'&&RUN&&!RUN.ended&&!G.paused)return cbTick(imp);cbSave()},Math.max(imp?2500:4000,w))}
{const f=renderHub;renderHub=function(){const r=f.apply(this,arguments);cbTick();cbAsk();return r}}
{const f=endRun;endRun=function(){const r=f.apply(this,arguments);cbTick(1);return r}}
{const f=enEnd;enEnd=function(){const r=f.apply(this,arguments);cbTick(1);return r}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cbReady()&&CB.ok&&!CB.cf&&Date.now()-CB.last>CB.min)cbSave({hide:1})});
addEventListener('online',()=>cbTick(1));

/* ================= 還原 ================= */
function cbUndoKeep(){try{localStorage.setItem(CB.UNDO,JSON.stringify({at:Date.now(),s:JSON.parse(JSON.stringify(SAVE))}))}catch(e){}}
const cbUndo=()=>{try{const o=JSON.parse(localStorage.getItem(CB.UNDO)||'null');return o&&o.s&&o.s.v===2&&Date.now()-o.at<30*864e5?o:null}catch(e){return null}};
function cbUse(o){SAVE=Object.assign(newSave(),o);save();CB.cf=null;TEL.q.length=0;location.replace(location.pathname+location.search)}
async function cbTake(code,q,old){const r=await cbCall({op:'get',code,rev:q.rev});if(!r||!r.ok)throw new Error('get');const o=JSON.parse(await cbOpen(r.data));if(!o||o.v!==2||!Array.isArray(o.inv)||!(o.lvl>=1))throw new Error('bad');
  if(SAVE.runs>0)cbUndoKeep();o.cbc=code;o.cbs=1;cbPut({code,rev:q.rev,at:q.at,h:'',fz:old?1:0});cbUse(o)}

/* ================= 畫面 ================= */
const cbWhen=t=>{const d=new Date(t),n=new Date(),p=v=>String(v).padStart(2,'0'),hm=p(d.getHours())+':'+p(d.getMinutes());if(d.toDateString()===n.toDateString())return'今天 '+hm;n.setDate(n.getDate()-1);return d.toDateString()===n.toDateString()?'昨天 '+hm:d.getMonth()+1+'/'+d.getDate()+' '+hm};
const cbI=q=>{let o={};try{o=JSON.parse(q.info)||{}}catch(e){}return o};
function cbCard(t,lvl,runs,o,at,btn){const li=(a,b)=>h('span',null,a,h('b',null,b));return h('div',{cls:'cbCard'},h('div',{cls:'hd'},h('b',null,t),h('small',null,at)),h('div',{cls:'nm'},(o.n?o.n+'　':'')+'Lv '+lvl),h('div',{cls:'st'},li('主線 ',(o.c||0)+' / 10 章'),li('出征 ',runs+' 次'),o.en?li('無盡 ','第 '+o.en+' 波'):null,o.tw?li('骨塔 ',o.tw+' 層'):null),btn)}
const cbHd=(t,s)=>h('div',{cls:'resHead'},s?h('small',null,s):null,h('h2',null,t));
const cbB=(t,c,fn)=>h('button',{type:'button',cls:'btn '+c,on:{click:fn}},t);
function cbCopy(t,b){const o=b.textContent,ok=()=>{b.textContent='已複製';setTimeout(()=>b.textContent=o,1600)},no=()=>{const s=getSelection(),r=document.createRange(),e=document.querySelector('.cbCode b');if(e){r.selectNodeContents(e);s.removeAllRanges();s.addRange(r)}toast('無法自動複製，請長按還原碼複製')};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}}
function cbStat(){const e=$('cbSt');if(!e)return;const L=cbLoc(),y=L.code===SAVE.cbc&&L.at;e.textContent=CB.busy?'備份中…':CB.err?CB.err+(y?'（上次成功：'+cbWhen(L.at)+'）':''):y?'上次備份：'+cbWhen(L.at):'還沒有備份過';e.className=CB.err&&!CB.busy?'bad':''}
const cbCodeBox=()=>h('div',{cls:'cbCode'},h('small',null,'你的還原碼'),h('b',null,SAVE.cbc));

const cbOld=backupModal;
backupModal=async function(){const off=async()=>!TEL_URL||!await cbPing();if(CB.ok!==true){showModal(cbHd('存檔備份'),h('p',{cls:'lkNote cbT'},'連線中…'));const x=await off();if($('modal').hidden)return;if(x)return cbOld()}
  const on=SAVE.cbs===1,u=cbUndo(),K=[cbHd('存檔備份','目前 Lv '+SAVE.lvl)];
  if(on&&!SAVE.cbc){SAVE.cbc=cbCodeNew();save()}
  const L0=cbLoc(),had=L0.code===SAVE.cbc&&L0.at;if(on)K.push(had?cbCodeBox():null,h('p',{id:'cbSt'}),h('p',{cls:'lkNote cbT'},had?'換手機或進度不見時，輸入這組碼就能接回來。請截圖或抄下來；拿到碼的人就能讀取這份存檔，不要公開。':'第一次備份成功後，還原碼會顯示在這裡。'),
    h('div',{cls:'row'},cbB('立即備份','ghost',async()=>{if(!SAVE.runs){toast('先完成一次出征，才有東西可以備份');return}CB.err='';const r=await cbSave({now:1});if(r==='ok'){toast('備份完成');if(!had)backupModal()}}),had?cbB('複製還原碼','pri',e=>cbCopy(SAVE.cbc,e.currentTarget)):null));
  else K.push(h('p',{cls:'lkNote cbT'},'進度目前只存在這支裝置。開啟自動備份後會得到一組還原碼，換手機或進度不見時能接回來。'),h('div',{cls:'row'},cbB('開啟自動備份','pri',()=>{if(SAVE.runs>0)return cbFirst();SAVE.cbs=1;save();backupModal()})));
  K.push(h('div',{cls:'cbMore'},cbB('輸入還原碼','ghost',()=>cbEnter()),u?cbB('復原到還原前','ghost',()=>cbUndoAsk(u)):null,cbB('長存檔碼','ghost',()=>cbOld()),on?cbB('關閉自動備份','ghost',()=>{SAVE.cbs=0;save();clearTimeout(CB.t);toast('已關閉，之前的備份還留著');backupModal()}):null),h('div',{cls:'row'},cbB('關閉','ghost',closeModal)));
  showModal(...K.filter(Boolean));cbStat()};
function cbUndoAsk(u){showModal(cbHd('復原到還原前'),h('p',{cls:'lkNote cbT'},'會換回還原之前留在這支裝置的進度，現在的進度會被蓋掉。'),cbCard('還原前的進度',u.s.lvl,u.s.runs||0,cbInfo(u.s),cbWhen(u.at)),h('div',{cls:'row'},cbB('返回','ghost',()=>backupModal()),cbB('換回來','pri',()=>{const s=u.s;cbUndoKeep();cbUse(s)})))}
function cbEnter(pre){const i=h('input',{type:'text',id:'wName',cls:'cbIn',maxlength:'20',placeholder:'BONE-XXXX-XXXX',autocomplete:'off',autocapitalize:'characters',spellcheck:'false','aria-label':'還原碼'}),m=h('p',{cls:'lkNote cbT'},'輸入另一支裝置上的還原碼。會先讓你看過內容，確認後才覆蓋。');if(pre)i.value=pre;
  const go=async e=>{const b=e&&e.currentTarget,c=cbNorm(i.value);if(!c){m.textContent='還原碼是 BONE 加上兩組四個字，請再檢查一次。碼裡不會有數字 0、1 和英文 I、O。';return}if(CB.lk)return;CB.lk=1;m.textContent='尋找中…';try{const r=await cbCall({op:'list',code:c});if(!i.isConnected)return;if(!r||!r.ok)throw 0;if(!r.list.length){m.textContent='找不到這組碼的備份。請檢查有沒有打錯，並確認另一支裝置的備份頁有顯示「上次備份」的時間。';return}cbPick(c,r.list)}catch(x){m.textContent='連不上網路，請稍後再試。'}finally{CB.lk=0}};
  i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go()});showModal(cbHd('輸入還原碼'),i,m,h('div',{cls:'row'},cbB('返回','ghost',()=>backupModal()),cbB('尋找','pri',go)));if(pre)go();else if(!isTouch)i.focus()}
function cbPick(code,L){const w=h('p',{cls:'lkNote cbT'},SAVE.runs>0?`這支裝置現在是 Lv ${SAVE.lvl}，還原後會被換掉（可以在備份頁換回來）。`:'選一份進度接著玩。');
  showModal(cbHd('選一份進度'),w,h('div',{cls:'cbL'},...L.map((q,i)=>cbCard(i?'較早的備份':'最新備份',q.lvl,q.runs,cbI(q),cbWhen(q.at),cbB('還原這份',i?'ghost':'pri',async e=>{const b=e.currentTarget;if(CB.lk)return;CB.lk=1;b.textContent='還原中…';try{await cbTake(code,q,i>0)}catch(x){b.textContent='還原這份';w.textContent=x.message==='old'?'這個瀏覽器版本太舊，無法讀取備份，請更新系統後再試。':'讀取失敗，現在的進度沒有變動。請再試一次。'}finally{CB.lk=0}})))),h('div',{cls:'row'},cbB('返回','ghost',()=>cbEnter())))}
/* 兩支裝置都有進度，或進度倒退：不自動覆蓋，讓玩家選 */
function cbConflict(){const q=CB.cf;if(!q||!(G.mode==='hub'||!$('title').hidden)||!$('modal').hidden&&!$('cbSt'))return;const w=h('p',{cls:'lkNote cbT'},CB.cfk==='back'?'備份裡的進度比這支裝置多，所以先不覆蓋。要用哪一份？':'另一支裝置有存過新的進度。要用哪一份？沒選的那份不會馬上刪掉。');
  showModal(cbHd('兩份進度不一樣'),w,h('div',{cls:'cbL'},cbCard('這支裝置',SAVE.lvl,SAVE.runs,cbInfo(SAVE),'現在',cbB('用這份','ghost',async()=>{closeModal();toast(await cbSave({force:1})==='ok'?'已改用這支裝置的進度':'備份失敗，稍後會再問一次')})),
    cbCard('備份',q.lvl,q.runs,cbI(q),cbWhen(q.at),cbB('用這份','pri',async e=>{const b=e.currentTarget;if(CB.lk)return;CB.lk=1;b.textContent='讀取中…';try{await cbTake(SAVE.cbc,q)}catch(x){b.textContent='用這份';w.textContent='讀取失敗，進度沒有變動。請再試一次。'}finally{CB.lk=0}}))),h('div',{cls:'row'},cbB('晚點再決定','ghost',closeModal)))}
/* 第一次：說明並給碼。按「不要」就不上傳 */
/* 先備份成功才把碼給玩家：碼早於備份出現的話，另一支裝置會找不到（Yomi 第一次用就遇到） */
function cbFirst(){const m=h('p',{cls:'lkNote cbT'},'把進度自動備份到雲端，並給你一組還原碼。換手機或進度不見時，輸入碼就能接回來。'),b=cbB('開始備份','pri',async()=>{if(CB.lk)return;CB.lk=1;b.textContent='備份中…';SAVE.cbs=1;save();let r=await cbSave({now:1});for(let i=0;r==='skip'&&CB.busy&&i<40;i++)await new Promise(z=>setTimeout(z,500));if(r==='skip')r=await cbSave({now:1});CB.lk=0;if(!b.isConnected)return;if(r==='ok')return cbDone();b.textContent='再試一次';m.textContent=(CB.err||'備份失敗')+'。進度還在這支裝置上，不受影響。'});
  showModal(cbHd('幫你把進度收好'),m,h('p',{cls:'lkNote cbT'},'備份內容是遊戲存檔（含你取的名字），存在作者的 Google 試算表。可以隨時在左上角的設定關閉。'),h('div',{cls:'row'},b),h('button',{type:'button',cls:'wLink cbNo',on:{click:()=>{SAVE.cbs=0;save();closeModal()}}},'不要備份'))}
function cbDone(){showModal(cbHd('備份完成'),cbCodeBox(),h('p',{cls:'lkNote cbT'},'請截圖或抄下來。到另一支裝置的標題頁點「備份／還原存檔」，輸入這組碼就能接著玩。'),h('p',{cls:'lkNote cbT'},'之後會自動更新，隨時可以點左上角的等級查看。'),h('div',{cls:'row'},cbB('複製還原碼','ghost',e=>cbCopy(SAVE.cbc,e.currentTarget)),cbB('知道了','pri',closeModal)))}
let cbAsked=0;async function cbAsk(){if(CB.cf)return setTimeout(cbConflict,600);if(!SAVE||SAVE.cbs!=null||cbAsked||window.__noRender||SAVE.runs<1||!TEL_URL)return;cbAsked=1;if(!await cbPing()){cbAsked=0;return}setTimeout(()=>{if(G.mode!=='hub'||!$('modal').hidden||SAVE.cbs!=null){cbAsked=0;return}cbFirst()},900)}
/* 開啟遊戲時：網址帶 #restore=還原碼 就直接找；有別支裝置的新進度就先問 */
addEventListener('load',()=>setTimeout(async()=>{if(!SAVE||window.__noRender)return;const m=/[#&]restore=([^&]+)/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);const c=cbNorm(decodeURIComponent(m[1]));if(c&&await cbPing())return cbEnter(c)}
  const L=cbLoc();if(!cbReady()||!SAVE.cbc||L.fz||!await cbPing())return;try{const r=await cbCall({op:'list',code:SAVE.cbc});const q=r&&r.ok&&r.list[0];if(q&&q.dev!==cbDev()&&q.rev!==(L.code===SAVE.cbc?L.rev:'')){CB.cf=q;CB.cfk='other';cbConflict()}}catch(e){}},1200));
