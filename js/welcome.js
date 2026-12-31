/* 被遺忘者之路 · 新玩家開場（v1.9.1）
 * 取名與遊玩紀錄告知 → 直接進第一章 → 三步引導（移動、停下攻擊、進傳送門）→ 第一次回營地說明怎麼變強
 * 另有：內建瀏覽器提醒、存檔備份／還原 */
'use strict';
/* ---------- 遊玩紀錄：新玩家看過說明前不送；關閉後不送 ---------- */
const wNew=()=>SAVE&&!SAVE.lookSet&&!SAVE.runs;
const _wFlush=telFlush;telFlush=function(){if(!SAVE)return;if(SAVE.telOff){TEL.q.length=0;return}if(wNew())return;return _wFlush()};

/* ---------- 名字 ---------- */
const wName=()=>{const n=SAVE.tname&&!SAVE.dev?SAVE.tname:SAVE.tname||'';return SAVE.clear.c10?(n?'王　'+n:'遺忘者之王'):n||'無名的被遺忘者'};
const _wHub=renderHub;renderHub=function(){_wHub();const n=document.querySelector('.acctName');if(n){n.textContent=wName();if(!n.dataset.w){n.dataset.w=1;n.addEventListener('click',()=>nameModal(false))}}};
function nameModal(first,then){const inp=h('input',{type:'text',id:'wName',maxlength:'10',placeholder:'無名的被遺忘者',autocomplete:'off','aria-label':'名字'}),ck=h('input',{type:'checkbox',id:'wTel'});inp.value=SAVE.tname||'';ck.checked=!SAVE.telOff;
  const ok=()=>{const v=inp.value.trim().slice(0,10);if(v)SAVE.tname=v;else delete SAVE.tname;SAVE.telOff=!ck.checked;save();closeModal();if(first)then();else renderHub()};
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')ok()});
  showModal(h('div',{cls:'resHead'},first?h('small',null,'瘟疫的低語消失了'):null,h('h2',null,first?'還記得自己的名字嗎？':'名字與紀錄')),inp,
    h('label',{cls:'wTel',for:'wTel'},ck,h('span',null,h('b',null,'把遊玩紀錄傳給作者'),h('small',null,'包含名字、關卡進度、技能選擇和倒下的地方，只用來調整難度。不想傳就取消勾選，照樣能玩。'))),
    h('div',{cls:'row'},first?null:h('button',{type:'button',cls:'btn ghost',on:{click:()=>backupModal()}},'存檔備份'),h('button',{type:'button',cls:'btn pri',on:{click:ok}},first?'踏上道路':'儲存')),first?null:h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'取消')))}
$('startBtn').addEventListener('click',e=>{if(!wNew())return;e.stopImmediatePropagation();nameModal(true,()=>{SAVE.lookSet=true;SAVE.coach=1;save();$('title').hidden=true;G.mode='hub';telFlush();startRun('c1',{})})},true);

/* ---------- 三步引導 ---------- */
const COACH=[['按住畫面拖曳，就能移動','drag'],['放開手停下來，會自動攻擊','stop'],['敵人清光了，往上走進傳送門','up']];
let wEl=null,wAcc=0,wK=0;
function coachShow(i){if(!wEl){wEl=h('div',{id:'coach'},h('i',null),h('b',null,''));$('hud').append(wEl)}if(i==null){wEl.hidden=true;return}wEl.hidden=false;if(wEl.dataset.i!==String(i)){wEl.dataset.i=i;wEl.className=COACH[i][1];wEl.lastChild.textContent=COACH[i][0]}$('joyHint').style.visibility='hidden'}
const _wPl=updPlayer;updPlayer=function(dt){_wPl(dt);const s=SAVE.coach;if(!s||!RUN)return;if(RUN.roomN>1){SAVE.coach=0;coachShow(null);$('joyHint').style.visibility='';save();return}
  if(RUN.choosing){coachShow(null);return}
  if(RUN.state==='door'){coachShow(2);return}
  if(s===1){coachShow(0);if(P.moving)wAcc+=dt;if(wAcc>.8){SAVE.coach=2;wK=RUN.kills}}
  else if(s===2){coachShow(1);if(RUN.kills>=wK+2)SAVE.coach=3}else coachShow(null)};

/* 隨時能離開：第一次玩在第 3 間指給他看；30 間的長章節每 10 間提醒一次 */
const _wEnter=enterRoom;enterRoom=function(n){const r=_wEnter(n);Promise.resolve(r).then(()=>{if(!RUN||RUN.ended||RUN.roomN!==n||RUN.stage.type!=='main')return;
  if(!SAVE.tipQuit&&n>=3){SAVE.tipQuit=1;save();const b=$('hud').querySelector('.pauseBtn')||$('pauseBtn');const t=h('div',{id:'tipQuit'},h('b',null,'已自動保存'),h('span',null,'想休息就按這裡，下次接著打'));$('hud').append(t);if(b)b.classList.add('tipOn');setTimeout(()=>{t.remove();if(b)b.classList.remove('tipOn')},6500)}
  else if(RUN.total>=30&&(n===11||n===21))toast(`已保存，剩 ${RUN.total-n+1} 間；想休息隨時按暫停`)});return r};

/* ---------- 第一次回營地 ---------- */
const _wHub2=renderHub;renderHub=function(){_wHub2();if((SAVE.coach===0||SAVE.coach&&SAVE.runs)&&!SAVE.camp&&G.mode==='hub'&&$('modal').hidden){SAVE.camp=1;save();
  const li=(ic,t,d)=>{const e=h('div',{cls:'loot'},svg(ic),h('span',null,h('b',null,t),h('small',null,d)));return e};
  showModal(h('div',{cls:'resHead'},h('h2',null,'倒下不會白費')),h('div',{cls:'resLoot wCamp'},li('weapon','裝備','點「換上最強」就好；金幣拿來強化，換裝會繼承'),li('xp','天賦','升級拿到的點數，按一下就能分配'),li('scroll','任務','地圖上的 NPC 和每日任務會給魂晶，拿來召喚裝備')),h('p',{cls:'lkNote',style:'text-align:center'},'哪裡亮紅點，就點哪裡。'),h('div',{cls:'row'},h('button',{type:'button',cls:'btn pri',on:{click:closeModal}},'知道了')))}};

/* 離開外觀頁時主角轉回正面 */
const _wTab=switchTab;switchTab=function(t){const r=_wTab(t);if(t!=='tabLook'&&hubChar)hubChar.root.rotation.y=.35;return r};

/* ---------- 標題頁：瀏覽器提醒、存檔備份 ---------- */
(()=>{const ua=navigator.userAgent,app=/Line\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger/i.test(ua),ios=/iPhone|iPad/.test(ua),pwa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const t=$('title'),hint=t.querySelector('.hint');
  const msg=app?'你正用 App 內建的瀏覽器，進度可能不會保留。請從選單改用 Safari 或 Chrome 開啟。':ios&&!pwa?'建議先按「分享 → 加入主畫面」，再從主畫面開始玩：全螢幕，進度也比較不會不見。':'';
  if(msg)t.insertBefore(h('div',{cls:'wNote'+(app?' warn':'')},msg),hint);
  hint.after(h('button',{type:'button',cls:'wLink',on:{click:()=>backupModal()}},'備份／還原存檔'))})();
function backupModal(){const code=btoa(unescape(encodeURIComponent(JSON.stringify(SAVE)))),ta=h('textarea',{id:'wCode',rows:'5','aria-label':'存檔碼',spellcheck:'false',placeholder:'要還原時，把存檔碼貼在這裡'});let arm=null;
  const msg=h('p',{cls:'lkNote'},'換手機或換瀏覽器時使用。存檔碼很長，複製後貼到備忘錄保存。');
  const cp=()=>{const done=()=>msg.textContent='已複製存檔碼。',man=()=>{ta.value=code;ta.focus();ta.select();msg.textContent='無法自動複製，請長按上面的文字全選複製。'};try{navigator.clipboard.writeText(code).then(done,man)}catch(e){man()}};
  const back=e=>{let o=null;try{o=JSON.parse(decodeURIComponent(escape(atob(ta.value.replace(/\s+/g,'')))))}catch(x){}
    if(!o||o.v!==2||!Array.isArray(o.inv)||!(o.lvl>=1)){msg.textContent='存檔碼不完整或不正確，現在的進度沒有變動。';return}
    if(arm!==ta.value){arm=ta.value;e.currentTarget.textContent='確定覆蓋';msg.textContent=`這份存檔是 Lv ${o.lvl}，會蓋掉現在的 Lv ${SAVE.lvl}。再按一次確定。`;return}
    if(typeof cbUndoKeep==='function')cbUndoKeep();SAVE=Object.assign(newSave(),o);save();location.reload()};
  ta.addEventListener('keydown',e=>e.stopPropagation());
  showModal(h('div',{cls:'resHead'},h('small',null,`目前 Lv ${SAVE.lvl}`),h('h2',null,'存檔備份')),ta,msg,h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:back}},'還原'),h('button',{type:'button',cls:'btn pri',on:{click:cp}},'複製存檔碼')),h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉')))}
