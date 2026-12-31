# 找出能左右滑的容器（刻意橫向捲動的除外由人看）
J="""t=>{const o=[];for(const e of document.querySelectorAll('body *')){if(!e.clientWidth||!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const s=getComputedStyle(e);if(!/auto|scroll/.test(s.overflowX))continue;const d=e.scrollWidth-e.clientWidth;if(d>0){const r=e.getBoundingClientRect(),k=[...e.querySelectorAll('*')].filter(c=>c.getBoundingClientRect().right>r.right+.5||c.getBoundingClientRect().left<r.left-.5).slice(0,3).map(c=>c.tagName+'.'+(c.className.baseVal??c.className)+'#'+c.id);o.push(t+': '+e.tagName+'.'+e.className+'#'+e.id+' 多 '+d+'px ← '+k.join(' | '))}}return o}"""
def ck(t):
    for x in ev(J,t):print(x)
ev("()=>{for(let i=0;i<30;i++){const it=genGear(30+i%9,['weapon','head','armor','ring','neck'][i%5],null,{r:i%6});it.up=i%7;SAVE.inv.push(it)}for(let i=1;i<11;i++)SAVE.clear['c'+i]=1;SAVE.unl=['sys:runes','slot:neck'];for(let i=0;i<9;i++)SAVE.runes.push(genRune(1+i%5));SAVE.ending=1;SAVE.gold=1e6;SAVE.crystals=9999;save();renderHub()}")
for t in ['tabStage','tabGear','tabGacha','tabQuest','tabTal','tabLook']:ev("t=>switchTab(t)",t);pg.wait_for_timeout(500);ck(t)
ev("()=>{switchTab('tabGear');gearView='rune';renderGear()}");pg.wait_for_timeout(300);ck('符文');ev("()=>{gearView='gear';switchTab('tabStage')}")
for n,f in {'地圖':"document.querySelector('.scMap').hidden=false",'設定':'settingsModal()','備份':'cbFirst()','還原碼':'cbEnter()','詳情':'itemModal(SAVE.inv[5])','最強':'bestModal()','強化':'autoUpModal()','合成':'mergeModal()','清理':'cleanModal()','無盡':'enEntry()','遠征':'tkEntry()','走位':'dgEntry()','競技場':"regionModal('ar')",'章節':"regionModal('c3')",'骨塔':"regionModal('tw')",'抽十':"openBox('soul',10)"}.items():
    try:ev("()=>{closeModal();"+f+"}");pg.wait_for_timeout(500);ck(n)
    except Exception as x:print(n,'略過',str(x)[:80])
ev("()=>{closeModal();SAVE.clear={c1:1,c2:1,c3:1,c4:1};startRun('c5',{})}");pg.wait_for_function("RUN&&RUN.state!=='trans'",timeout=60000);pg.wait_for_timeout(1500);ev("openPause()");pg.wait_for_timeout(300);ck('暫停');ev("()=>{document.getElementById('pause').hidden=true;G.paused=false}")
ev("()=>{RUN.roomN=RUN.total;RUN.gold=4558;endRun(true)}");pg.wait_for_timeout(4500);ck('結算');pg.screenshot(path='/home/claude/work/en_hs.png')
b=ev("()=>{const e=[...document.querySelectorAll('.sheet')].find(e=>e.offsetParent||e.clientWidth);e.scrollLeft=60;return [e.id||e.className,e.scrollLeft,getComputedStyle(e).touchAction]}");print('硬拖',b)
# 真的用手指左右拖、上下滑
s=pg.context.new_cdp_session(pg)
def drag(x0,y0,x1,y1):
    s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
    for i in range(1,13):s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/12,'y':y0+(y1-y0)*i/12}]});pg.wait_for_timeout(16)
    s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(350)
Q="()=>{const e=document.querySelector('#result .sheet');return [e.scrollLeft,e.scrollTop,e.scrollHeight-e.clientHeight]}"
ev("()=>{const e=document.querySelector('#result .sheet');e.scrollLeft=0;e.style.maxHeight='420px'}")
drag(300,500,100,500);print('左右拖後',ev(Q));drag(200,560,200,330);print('上下滑後',ev(Q));drag(300,520,120,430);print('斜拖後',ev(Q))
